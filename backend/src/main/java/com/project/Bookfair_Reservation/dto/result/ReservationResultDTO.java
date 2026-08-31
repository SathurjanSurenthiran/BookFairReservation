package com.project.Bookfair_Reservation.dto.result;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReservationResultDTO {

    private Long reservationId;
    private String message;
    private String userName;
    private String stallName;
    private String date;
    private String type;
    private String status;

    public ReservationResultDTO(Long reservationId, String message) {
        this.reservationId = reservationId;
        this.message = message;
    }
}
