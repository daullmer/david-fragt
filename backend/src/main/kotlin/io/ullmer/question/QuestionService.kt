package io.ullmer.question

import io.ullmer.user.User
import io.ullmer.user.UserRepository
import io.ullmer.user.Vote
import io.ullmer.user.VoteDirection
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
    private val userRepository: UserRepository,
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
        return mongoTemplate.aggregate<Question>(aggregation, "questions")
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

    fun vote(questionId: String, user: User, direction: VoteDirection): Question {
        val question = questionRepository.findById(questionId)
            .orElseThrow { NoSuchElementException("Question not found: $questionId") }

        val existingVote = user.votes.find { it.questionId == questionId }

        // Remove old vote if exists
        if (existingVote != null) {
            val field = if (existingVote.vote == VoteDirection.UP) "votesUp" else "votesDown"
            mongoTemplate.updateFirst(
                Query(Criteria.where("_id").`is`(questionId)),
                Update().inc(field, -1),
                Question::class.java
            )
            val updatedVotes = user.votes.filter { it.questionId != questionId }
            userRepository.save(user.copy(votes = updatedVotes))
        }

        // If toggling same direction, just remove
        if (existingVote?.vote == direction) {
            return questionRepository.findById(questionId).get()
        }

        // Apply new vote
        val field = if (direction == VoteDirection.UP) "votesUp" else "votesDown"
        mongoTemplate.updateFirst(
            Query(Criteria.where("_id").`is`(questionId)),
            Update().inc(field, 1),
            Question::class.java
        )

        val currentUser = userRepository.findById(user.id!!).get()
        userRepository.save(currentUser.copy(votes = currentUser.votes + Vote(questionId, direction)))

        return questionRepository.findById(questionId).get()
    }

    fun toggleFavorite(questionId: String, user: User): Boolean {
        questionRepository.findById(questionId)
            .orElseThrow { NoSuchElementException("Question not found: $questionId") }

        val isFavorite = questionId in user.favorites
        val updated = if (isFavorite) {
            user.copy(favorites = user.favorites - questionId)
        } else {
            user.copy(favorites = user.favorites + questionId)
        }
        userRepository.save(updated)
        return !isFavorite
    }

    fun submit(text: String, categoryId: String, userId: String): Question {
        return questionRepository.save(
            Question(
                text = text,
                categoryId = categoryId,
                submittedBy = userId,
                status = QuestionStatus.PENDING
            )
        )
    }

    fun findBySubmittedBy(userId: String): List<Question> = questionRepository.findBySubmittedBy(userId)

    fun findPending(): List<Question> = questionRepository.findByStatus(QuestionStatus.PENDING)

    fun review(id: String, reviewedBy: String, approved: Boolean, note: String? = null): Question {
        val question = questionRepository.findById(id)
            .orElseThrow { NoSuchElementException("Question not found: $id") }
        return questionRepository.save(
            question.copy(
                status = if (approved) QuestionStatus.PUBLISHED else QuestionStatus.REJECTED,
                reviewedBy = reviewedBy,
                reviewNote = note,
                reviewedAt = java.time.Instant.now(),
                publishedAt = if (approved) java.time.Instant.now() else null
            )
        )
    }
}
