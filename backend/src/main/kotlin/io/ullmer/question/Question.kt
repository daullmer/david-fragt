package io.ullmer.question

import org.springframework.data.annotation.Id
import org.springframework.data.mongodb.core.mapping.Document
import java.time.Instant
import java.time.LocalDate

enum class QuestionStatus {
    PUBLISHED, PENDING, REJECTED
}

data class Faq(
    val question: String,
    val answer: String
)

@Document(collection = "questions")
data class Question(
    @Id val id: String? = null,
    val categoryId: String,
    val text: String,
    val status: QuestionStatus = QuestionStatus.PENDING,
    val submittedBy: String? = null,
    val votesUp: Int = 0,
    val votesDown: Int = 0,
    val faqs: List<Faq> = emptyList(),
    val dailyDate: LocalDate? = null,
    val reviewedBy: String? = null,
    val reviewNote: String? = null,
    val createdAt: Instant = Instant.now(),
    val publishedAt: Instant? = null,
    val reviewedAt: Instant? = null
)
