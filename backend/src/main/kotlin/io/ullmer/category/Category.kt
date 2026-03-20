package io.ullmer.category

import org.springframework.data.annotation.Id
import org.springframework.data.mongodb.core.index.Indexed
import org.springframework.data.mongodb.core.mapping.Document
import java.time.Instant

@Document(collection = "categories")
data class Category(
    @Id val id: String? = null,
    val name: String,
    @Indexed(unique = true) val slug: String,
    val description: String = "",
    val icon: String? = null,
    val sortOrder: Int = 0,
    val createdAt: Instant = Instant.now()
)
