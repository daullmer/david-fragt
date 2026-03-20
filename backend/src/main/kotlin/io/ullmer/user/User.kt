package io.ullmer.user

import org.springframework.data.annotation.Id
import org.springframework.data.mongodb.core.index.Indexed
import org.springframework.data.mongodb.core.mapping.Document
import java.time.Instant

enum class UserRole {
    USER, MODERATOR, ADMIN
}

data class Vote(
    val questionId: String,
    val vote: VoteDirection
)

enum class VoteDirection {
    UP, DOWN
}

@Document(collection = "users")
data class User(
    @Id val id: String? = null,
    @Indexed(unique = true) val email: String,
    val name: String,
    val avatarUrl: String? = null,
    val role: UserRole = UserRole.USER,
    val favorites: List<String> = emptyList(),
    val votes: List<Vote> = emptyList(),
    val createdAt: Instant = Instant.now()
)
