package io.ullmer.question

import org.springframework.data.mongodb.repository.MongoRepository
import java.time.LocalDate

interface QuestionRepository : MongoRepository<Question, String> {
    fun findByStatusAndCategoryId(status: QuestionStatus, categoryId: String): List<Question>
    fun findByStatus(status: QuestionStatus): List<Question>
    fun findByDailyDate(dailyDate: LocalDate): Question?
    fun findBySubmittedBy(submittedBy: String): List<Question>
}
