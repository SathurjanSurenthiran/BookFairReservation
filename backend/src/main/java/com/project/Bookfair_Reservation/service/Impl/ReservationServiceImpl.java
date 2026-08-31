package com.project.Bookfair_Reservation.service.Impl;

import com.project.Bookfair_Reservation.dto.request.ReservationCancelReqDto;
import com.project.Bookfair_Reservation.dto.request.ReservationRequestDTO;
import com.project.Bookfair_Reservation.dto.result.ReservationResultDTO;
import com.project.Bookfair_Reservation.entity.Reservation;
import com.project.Bookfair_Reservation.entity.ReservationStall;
import com.project.Bookfair_Reservation.entity.Stall;
import com.project.Bookfair_Reservation.entity.User;
import com.project.Bookfair_Reservation.enumtype.ReservationStatus;
import com.project.Bookfair_Reservation.exception.BadRequestException;
import com.project.Bookfair_Reservation.exception.ResourceNotFoundException;
import com.project.Bookfair_Reservation.exception.UnauthorizedActionException;
import com.project.Bookfair_Reservation.repository.ReservationRepository;
import com.project.Bookfair_Reservation.repository.StallRepository;
import com.project.Bookfair_Reservation.repository.UserRepository;
import com.project.Bookfair_Reservation.service.EmailService;
import com.project.Bookfair_Reservation.service.ReservationService;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
@Slf4j
public class ReservationServiceImpl implements ReservationService {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StallRepository stallRepository;

    @Autowired
    private EmailService emailService;

    // Create Reservation
    @Override
    public ReservationResultDTO createReservation(ReservationRequestDTO requestDTO) {

        try {
            // Validate user access
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null) {
                String currentPrincipalEmail = authentication.getName();
                boolean isEmployee = authentication.getAuthorities().stream()
                        .anyMatch(r -> r.getAuthority().equals("ROLE_EMPLOYEE"));
                if (!isEmployee && !requestDTO.getUserEmail().equals(currentPrincipalEmail)) {
                    throw new UnauthorizedActionException("You can only create reservations for yourself.");
                }
            }

            // Validate stall count (max 3 at once)
            if (requestDTO.getStallId() == null ||
                    requestDTO.getStallId().isEmpty() ||
                    requestDTO.getStallId().size() > 3) {
                throw new BadRequestException("You can reserve maximum 3 stalls at a time.");
            }

            log.info("Reservation validation succuss...............");

            // Get user
            User user = userRepository.findByEmail(requestDTO.getUserEmail())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));

            // Count active stalls currently reserved/booked by the user
            List<Reservation> userReservations = reservationRepository.findByUser_Id(user.getId());
            int activeStallsCount = 0;
            for (Reservation r : userReservations) {
                if (r.getStatus() != ReservationStatus.CANCELLED && r.getStatus() != ReservationStatus.EXPIRED) {
                    if (r.getReservationStalls() != null) {
                        activeStallsCount += r.getReservationStalls().size();
                    }
                }
            }

            if (activeStallsCount + requestDTO.getStallId().size() > 3) {
                throw new BadRequestException("Maximum total 3 stalls allowed per user. You have already booked/reserved " + activeStallsCount + " stall(s).");
            }

            // Prevent double booking
            for (Long stallId : requestDTO.getStallId()) {
                boolean alreadyBooked = reservationRepository
                        .existsByReservationStalls_StallIdAndStatusNot(stallId, ReservationStatus.CANCELLED);

                if (alreadyBooked) {
                    throw new BadRequestException("Stall ID " + stallId + " already reserved.");
                }
            }

            // Create reservation
            Reservation reservation = Reservation.builder()
                    .user(user)
                    .qrCode(UUID.randomUUID().toString())
                    .status(ReservationStatus.PENDING_PAYMENT)
                    .build();

            reservation = reservationRepository.save(reservation);

            // Create reservation-stall mapping
            double totalAmountVal = 0.0;
            List<ReservationStall> reservationStalls = new ArrayList<>();
            for (Long stallId : requestDTO.getStallId()) {
                Stall stall = stallRepository.findById(stallId)
                        .orElseThrow(() -> new ResourceNotFoundException("Stall not found"));

                ReservationStall rs = ReservationStall.builder()
                        .reservation(reservation)
                        .stall(stall)
                        .build();

                stall.setStatus(com.project.Bookfair_Reservation.enumtype.StallStatus.BOOKED);
                stall.setReservedBy(user);
                stallRepository.save(stall);

                totalAmountVal += stall.getPrice();
                reservationStalls.add(rs);
            }

            reservation.setReservationStalls(reservationStalls);
            reservation.setTotalAmount(java.math.BigDecimal.valueOf(totalAmountVal));

            reservationRepository.save(reservation);
            return new ReservationResultDTO(reservation.getId(), "Reservation successful");
        } catch (Exception e) {
            throw new BadRequestException(e.getMessage());
        }
    }

    // User can see only his Reservations
    @Override
    public List<ReservationResultDTO> getReservationsByUser(String userEmail) {

        // Validate user access
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null) {
            String currentPrincipalEmail = authentication.getName();
            boolean isEmployee = authentication.getAuthorities().stream()
                    .anyMatch(r -> r.getAuthority().equals("ROLE_EMPLOYEE"));
            if (!isEmployee && !userEmail.equals(currentPrincipalEmail)) {
                throw new UnauthorizedActionException("You can only view your own reservations.");
            }
        }

        Long userId = userRepository.findByEmail(userEmail).get().getId();

        log.info("......................................................................................");

        List<Reservation> reservations = reservationRepository.findByUser_Id(userId);
        List<ReservationResultDTO> response = new ArrayList<>();
        for (Reservation r : reservations) {
            String userName = r.getUser().getFirstName() + " " + r.getUser().getLastName();
            String stallNames = "";
            if (r.getReservationStalls() != null) {
                stallNames = r.getReservationStalls().stream()
                        .map(rs -> rs.getStall().getStallName())
                        .collect(java.util.stream.Collectors.joining(", "));
            }
            String reservationDateStr = r.getReservationDate() != null ? r.getReservationDate().toString() : "";
            String userRoleStr = r.getUser().getRoles() != null ? r.getUser().getRoles().toString() : "";
            String reservationStatusStr = r.getStatus() != null ? r.getStatus().toString() : "";

            response.add(ReservationResultDTO.builder()
                    .reservationId(r.getId())
                    .message("Status: " + r.getStatus())
                    .userName(userName)
                    .stallName(stallNames)
                    .date(reservationDateStr)
                    .type(userRoleStr)
                    .status(reservationStatusStr)
                    .build());
        }
        return response;
    }

    // Employee and Admin view all
    @Override
    public List<ReservationResultDTO> getAllReservations() {
        List<Reservation> reservations = reservationRepository.findAll();
        List<ReservationResultDTO> response = new ArrayList<>();
        for (Reservation r : reservations) {
            String userName = r.getUser().getFirstName() + " " + r.getUser().getLastName();
            String stallNames = "";
            if (r.getReservationStalls() != null) {
                stallNames = r.getReservationStalls().stream()
                        .map(rs -> rs.getStall().getStallName())
                        .collect(java.util.stream.Collectors.joining(", "));
            }
            String reservationDateStr = r.getReservationDate() != null ? r.getReservationDate().toString() : "";
            String userRoleStr = r.getUser().getRoles() != null ? r.getUser().getRoles().toString() : "";
            String reservationStatusStr = r.getStatus() != null ? r.getStatus().toString() : "";

            response.add(ReservationResultDTO.builder()
                    .reservationId(r.getId())
                    .message("User ID: " + r.getUser().getId() + "| Status: " + r.getStatus())
                    .userName(userName)
                    .stallName(stallNames)
                    .date(reservationDateStr)
                    .type(userRoleStr)
                    .status(reservationStatusStr)
                    .build());
        }
        return response;
    }

    // Cancel Reservation
    @Override
    public ReservationResultDTO cancelReservation(ReservationCancelReqDto reservationCancelReqDto) {

        Long reservationId = reservationCancelReqDto.getReservationId();
        String userEmail = reservationCancelReqDto.getUserEmail();
        String role = String.valueOf(reservationCancelReqDto.getRoles());

        Long userId = userRepository.findByEmail(userEmail).get().getId();

        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found"));

        // Validate user access
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null) {
            String currentPrincipalEmail = authentication.getName();
            boolean isEmployee = authentication.getAuthorities().stream()
                    .anyMatch(r -> r.getAuthority().equals("ROLE_EMPLOYEE"));
            if (!isEmployee) {
                if (!userEmail.equals(currentPrincipalEmail)) {
                    throw new UnauthorizedActionException("You can only cancel your own reservation.");
                }
                if (!reservation.getUser().getEmail().equals(currentPrincipalEmail)) {
                    throw new UnauthorizedActionException("You can only cancel your own reservation.");
                }
            }
        }

        // USER can cancel only his reservation
        if (role.equals("PUBLISHER") || role.equals("VENDOR")) {
            if (!reservation.getUser().getId().equals(userId)) {
                throw new UnauthorizedActionException("You can cancel only your reservation.");
            }
        }

        reservation.setStatus(ReservationStatus.CANCELLED);
        reservationRepository.save(reservation);

        // add this code
        // Send cancellation email
        emailService.sendReservationCancelledEmail(
                reservation.getUser().getEmail(),
                reservation.getUser().getFirstName(),
                reservation.getId().toString());

        return new ReservationResultDTO(
                reservation.getId(),
                "Reservation cancelled successfully");
    }
}
