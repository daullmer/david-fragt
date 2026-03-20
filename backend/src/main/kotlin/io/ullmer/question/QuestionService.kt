package io.ullmer.question

import org.springframework.data.mongodb.core.MongoTemplate
import org.springframework.data.mongodb.core.aggregation.Aggregation
import org.springframework.data.mongodb.core.query.Criteria
import org.springframework.stereotype.Service
import java.time.LocalDate

@Service
class QuestionService(
    private val questionRepository: QuestionRepository,
    private val mongoTemplate: MongoTemplate
) {

    fun findRandom(categoryId: String? = null): Question? {
        val matchCriteria = Criteria.where("status").`is`(QuestionStatus.PUBLISHED)
        if (categoryId != null) {
            matchCriteria.and("categoryId").`is`(categoryId)
        }

        val aggregation = Aggregation.newAggregation(
            Aggregation.match(matchCriteria),
            Aggregation.sample(1)
        )

        return mongoTemplate.aggregate(aggregation, "questions", Question::class.java)
            .uniqueMappedResult
    }

    fun findById(id: String): Question? = questionRepository.findById(id).orElse(null)

    fun findDaily(): Question? = questionRepository.findByDailyDate(LocalDate.now())

    fun findAllPublished(): List<Question> = questionRepository.findByStatus(QuestionStatus.PUBLISHED)

    fun create(question: Question): Question = questionRepository.save(question)

    fun update(id: String, update: Question): Question {
        questionRepository.findById(id)
            .orElseThrow { NoSuchElementException("Question not found: $id") }
        return questionRepository.save(update.copy(id = id))
    }

    fun delete(id: String) = questionRepository.deleteById(id)
}
