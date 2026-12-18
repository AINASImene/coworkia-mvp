package fr.coworkia.backend.dto.auth;

public record AuthResponse(

        String token,
        String tokenType,
        long expiresIn,
        UserInfo user

) {

    public record UserInfo(
            Long id,
            String firstName,
            String lastName,
            String email,
            String role
    ) {}
}