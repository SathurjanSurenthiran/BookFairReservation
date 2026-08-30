package com.project.Bookfair_Reservation.service.Impl;

import com.project.Bookfair_Reservation.dto.GeneralResponseDto;
import com.project.Bookfair_Reservation.dto.request.UserLoginDto;
import com.project.Bookfair_Reservation.dto.request.UserSignUp;
import com.project.Bookfair_Reservation.dto.result.AuthResult;
import com.project.Bookfair_Reservation.entity.User;
import com.project.Bookfair_Reservation.enumtype.Roles;
import com.project.Bookfair_Reservation.repository.UserRepository;
import com.project.Bookfair_Reservation.service.UserAuthenticationService;
import com.project.Bookfair_Reservation.util.AccessJwtUtil;
import com.project.Bookfair_Reservation.util.HashUtil;
import com.project.Bookfair_Reservation.util.RefreshJwtUtil;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class UserAuthenticationServiceImpl implements UserAuthenticationService {
    @Autowired
    private AccessJwtUtil accessJwtUtil;

    @Autowired
    private RefreshJwtUtil refreshJwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HashUtil hashUtil;

    public GeneralResponseDto generalResponse;


    @Override
    public AuthResult signUp(UserSignUp userSignUp) {

        generalResponse = new GeneralResponseDto();

        if (!Roles.isValidRole(userSignUp.getRoles())) {
            generalResponse.setData("Invalid Role");
            generalResponse.setMsg("Enter Valid Roles");
            return new AuthResult(generalResponse, null, null, null, null);
        }

        if (userRepository.existsByEmail(userSignUp.getEmail())) {
            generalResponse.setData("Already Exists Email");
            generalResponse.setMsg("Enter Valid New Email");
            return new AuthResult(generalResponse, null, null, null, null);
        }
        try {
            User user = new User();
            user.setFirstName(userSignUp.getFirstName());
            user.setLastName(userSignUp.getLastName());
            user.setEmail(userSignUp.getEmail());
            user.setPassword(hashUtil.hashPwd(userSignUp.getPassword()));
            user.setMobileNumber(userSignUp.getMobileNumber());
            user.setRoles(userSignUp.getRoles());

            User savedUser = userRepository.save(user);

            java.util.Map<String, Object> userData = new java.util.HashMap<>();
            userData.put("email", savedUser.getEmail());
            userData.put("role", savedUser.getRoles().toString());
            userData.put("firstName", savedUser.getFirstName());
            userData.put("lastName", savedUser.getLastName());
            userData.put("mobileNumber", savedUser.getMobileNumber());

            generalResponse.setData(userData);
            generalResponse.setRes(true);
            generalResponse.setStatusCode(200);
            generalResponse.setMsg("User has been created");

            String accessToken = accessJwtUtil.generateToken(userSignUp.getEmail(), userSignUp.getRoles());
            String refreshToken = refreshJwtUtil.generateToken(userSignUp.getEmail(), userSignUp.getRoles());

            return new AuthResult(generalResponse, user.getEmail(), userSignUp.getRoles(), accessToken, refreshToken);
        } catch (Exception e) {
            generalResponse.setMsg(e.getMessage());
            generalResponse.setStatusCode(500);
            return new AuthResult(generalResponse, null, null, null, null);
        }
    }

    @Override
    public AuthResult login(UserLoginDto userLoginDto) {

        generalResponse = new GeneralResponseDto();

        try {

            User user = userRepository.findByEmail(userLoginDto.getEmail()).orElse(null);

            if (user == null || !hashUtil.matches(userLoginDto.getPassword(), user.getPassword())) {
                generalResponse.setData("Invalid Credentials");
                generalResponse.setRes(false);
                generalResponse.setMsg("Invalid email or password. Please try again.");
                generalResponse.setStatusCode(401);
                return new AuthResult(generalResponse, null, null, null, null);
            }


            java.util.Map<String, Object> userData = new java.util.HashMap<>();
            userData.put("email", user.getEmail());
            userData.put("role", user.getRoles().toString());
            userData.put("firstName", user.getFirstName());
            userData.put("lastName", user.getLastName());
            userData.put("mobileNumber", user.getMobileNumber());

            generalResponse.setData(userData);
            generalResponse.setRes(true);
            generalResponse.setMsg("Login Successful");
            generalResponse.setStatusCode(200);

            String accessToken = accessJwtUtil.generateToken(userLoginDto.getEmail(), user.getRoles());
            String refreshToken = refreshJwtUtil.generateToken(userLoginDto.getEmail(), user.getRoles());

            return new AuthResult(generalResponse, user.getEmail(), user.getRoles(), accessToken, refreshToken);

        } catch (Exception e) {
            generalResponse.setMsg(e.getMessage());
            generalResponse.setStatusCode(500);
            return new AuthResult(generalResponse, null, null, null, null);
        }

    }

    @Override
    public AuthResult refreshToken(HttpServletRequest request) {
        generalResponse = new GeneralResponseDto();
        try {
            Cookie[] cookies = request.getCookies();
            if (cookies == null) throw new IllegalArgumentException("Missing refresh token.");

            String refreshToken = null;

            for (Cookie cookie : cookies) {
                if ("REFRESH_TOKEN".equals(cookie.getName())) {
                    refreshToken = cookie.getValue();
                    break;
                }
            }

            if (refreshToken == null) throw new IllegalArgumentException("Missing refresh token.");

            if (!refreshJwtUtil.validateToken(refreshToken))
                throw new IllegalArgumentException("Invalid refresh token.");


            // Validate Refresh Token
            String email = refreshJwtUtil.extractEmail(refreshToken);
            Roles role = Roles.valueOf(refreshJwtUtil.extractRole(refreshToken));

            if (email != null) {
                // Generate New Tokens
                String newAccessToken = accessJwtUtil.generateToken(email, role);
                String newRefreshToken = refreshJwtUtil.generateToken(email, role);

                generalResponse.setRes(true);
                generalResponse.setStatusCode(200);
                generalResponse.setMsg("Refresh token generated successfully.");

                return new AuthResult(generalResponse, email, role, newAccessToken, newRefreshToken);
            }
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid refresh token.");
        }
        return new AuthResult(generalResponse, null, null, null, null);
    }

}
