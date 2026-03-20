package io.ullmer.auth

import io.ullmer.user.User
import io.ullmer.user.UserService
import org.slf4j.LoggerFactory
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

data class GoogleAuthRequest(val email: String, val name: String, val avatarUrl: String? = null)
data class AuthResponse(val token: String, val user: UserDto)
data class UserDto(val id: String, val email: String, val name: String, val avatarUrl: String?, val role: String)

fun User.toDto() = UserDto(
    id = id!!,
    email = email,
    name = name,
    avatarUrl = avatarUrl,
    role = role.name
)

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val userService: UserService,
    private val jwtTokenProvider: JwtTokenProvider
) {
    private val log = LoggerFactory.getLogger(javaClass)

    @PostMapping("/google")
    fun googleAuth(@RequestBody request: GoogleAuthRequest): ResponseEntity<AuthResponse> {
        log.info("Google auth request for email={}" , request.email)
        val user = userService.findOrCreate(
            email = request.email,
            name = request.name,
            avatarUrl = request.avatarUrl
        )
        val token = jwtTokenProvider.generateToken(user)
        log.info("Auth successful for userId={} role={}", user.id, user.role)
        return ResponseEntity.ok(AuthResponse(token = token, user = user.toDto()))
    }
}
