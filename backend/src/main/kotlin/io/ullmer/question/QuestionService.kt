package io.ullmer.question

import io.ullmer.user.VoteDirection
import org.slf4j.LoggerFactory
import org.springframework.data.mongodb.core.MongoTemplate
import org.springframework.data.mongodb.core.aggregate
import org.springframework.data.mongodb.core.aggregation.Aggregation
import org.springframework.data.mongodb.core.query.Criteria
import org.springframework.data.mongodb.core.query.Query
import org.springframework.data.mongodb.core.query.Update
import org.springframework.stereotype.Service
import java.time.LocalDate

@Service
class QuestionService(
    private val questionRepository: QuestionRepository,
    private val mongoTemplate: MongoTemplate
) {
    private val log = LoggerFactory.getLogger(javaClass)

    fun findRandom(categoryId: String? = null): Question? {
        log.debug("Finding random question, categoryId={}", categoryId)
        val matchCriteria = Criteria.where("status").`is`(QuestionStatus.PUBLISHED)
        if (categoryId != null) {
            matchCriteria.and("categoryId").`is`(categoryId)
        }
        val aggregation = Aggregation.newAggregation(
            Aggregation.match(matchCriteria),
            Aggregation.sample(1)
        )
        return mongoTemplate.aggregate<Question>(aggregation, "questions")
            .uniqueMappedResult.also {
                if (it != null) log.debug("Found random question id={}", it.id)
                else log.debug("No random question found")
            }
    }

    fun findById(id: String): Question? = questionRepository.findById(id).orElse(null)

    fun findDaily(): Question? = questionRepository.findByDailyDate(LocalDate.now())

    fun findAll(): List<Question> = questionRepository.findAll()

    fun findAllPublished(): List<Question> = questionRepository.findByStatus(QuestionStatus.PUBLISHED)

    fun create(question: Question): Question {
        val saved = questionRepository.save(question)
        log.info("Question created: id={} text={}", saved.id, saved.text.take(50))
        return saved
    }

    fun update(id: String, update: Question): Question {
        questionRepository.findById(id)
            .orElseThrow { NoSuchElementException("Question not found: $id") }
        val saved = questionRepository.save(update.copy(id = id))
        log.info("Question updated: id={}", saved.id)
        return saved
    }

    fun delete(id: String) {
        log.info("Question deleted: id={}", id)
        questionRepository.deleteById(id)
    }

    fun vote(questionId: String, direction: VoteDirection): Question {
        log.info("Processing vote: questionId={} direction={}", questionId, direction)
        questionRepository.findById(questionId)
            .orElseThrow { NoSuchElementException("Question not found: $questionId") }

        val field = if (direction == VoteDirection.UP) "votesUp" else "votesDown"
        mongoTemplate.updateFirst(
            Query(Criteria.where("_id").`is`(questionId)),
            Update().inc(field, 1),
            Question::class.java
        )

        return questionRepository.findById(questionId).get()
    }

    fun submit(text: String, categoryId: String, faq: String? = null): Question {
        log.info("New question submitted in categoryId={}", categoryId)
        return questionRepository.save(
            Question(
                text = text,
                categoryId = categoryId,
                status = QuestionStatus.PENDING,
                faq = faq
            )
        )
    }

    fun findPending(): List<Question> = questionRepository.findByStatus(QuestionStatus.PENDING)

    fun review(id: String, approved: Boolean, note: String? = null): Question {
        log.info("Reviewing questionId={} approved={}", id, approved)
        val question = questionRepository.findById(id)
            .orElseThrow { NoSuchElementException("Question not found: $id") }
        return questionRepository.save(
            question.copy(
                status = if (approved) QuestionStatus.PUBLISHED else QuestionStatus.REJECTED,
                reviewNote = note,
                reviewedAt = java.time.Instant.now(),
                publishedAt = if (approved) java.time.Instant.now() else null
            )
        )
    }
}
