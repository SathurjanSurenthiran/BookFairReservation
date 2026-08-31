package com.project.Bookfair_Reservation.dto.request;

import com.project.Bookfair_Reservation.enumtype.Roles;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
public class UserSignUp {
    @NotBlank(message = "First Name is required")
    String firstName;
    String lastName;

    @NotBlank(message = "Mobile Number is required")
    String mobileNumber;

    @NotBlank(message = "Email is required.")
    @Email(message = "Invalid email format.")
    String email;

    @NotBlank(message = "Password is required.")
    @Size(min = 8, message = "Password must be at least 8 characters")
    String password;

    @jakarta.validation.constraints.NotNull(message = "Role is required")
    Roles roles;
}
