package com.project.Bookfair_Reservation.dto.result;

import com.project.Bookfair_Reservation.enumtype.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentResultDTO {
    private String transactionId;
    private Long reservationId;
    private BigDecimal amount;
    private PaymentStatus status;
    private String message;
    
    // Additional fields for frontend integration
    private String user;
    private String date;
    private Long paymentId;

    public PaymentResultDTO(String transactionId, Long reservationId, BigDecimal amount, PaymentStatus status, String message) {
        this.transactionId = transactionId;
        this.reservationId = reservationId;
        this.amount = amount;
        this.status = status;
        this.message = message;
    }
}
