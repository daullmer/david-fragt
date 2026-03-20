package io.ullmer.question

import io.ullmer.question.QuestionStatus.PUBLISHED
import io.ullmer.user.UserRepository
import io.mockk.every
import io.mockk.mockk
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import org.springframework.data.mongodb.core.MongoTemplate
import org.springframework.data.mongodb.core.aggregation.AggregationResults
import java.time.LocalDate
import java.util.Optional

class QuestionServiceTest {

    private val questionRepository = mockk<QuestionRepository>()
    private val userRepository = mockk<UserRepository>()
    private val mongoTemplate = mockk<MongoTemplate>()
    private val questionService = QuestionService(questionRepository, userRepository, mongoTemplate)

    @Test
    fun `findById returns question when found`() {
        val question = Question(id = "1", categoryId = "cat1", text = "Gang oder Fenster?", status = PUBLISHED)
        every { questionRepository.findById("1") } returns Optional.of(question)

        val result = questionService.findById("1")

        assertNotNull(result)
        assertEquals("Gang oder Fenster?", result!!.text)
    }

    @Test
    fun `findById returns null when not found`() {
        every { questionRepository.findById("999") } returns Optional.empty()

        val result = questionService.findById("999")

        assertNull(result)
    }

    @Test
    fun `findDaily returns question for today`() {
        val today = LocalDate.now()
        val question = Question(id = "1", categoryId = "cat1", text = "Frage des Tages", status = PUBLISHED, dailyDate = today)
        every { questionRepository.findByDailyDate(today) } returns question

        val result = questionService.findDaily()

        assertNotNull(result)
        assertEquals("Frage des Tages", result!!.text)
    }

    @Test
    fun `findDaily returns null when no daily question`() {
        every { questionRepository.findByDailyDate(LocalDate.now()) } returns null

        val result = questionService.findDaily()

        assertNull(result)
    }

    @Test
    fun `findRandom uses sample aggregation`() {
        val question = Question(id = "1", categoryId = "cat1", text = "Zufällige Frage", status = PUBLISHED)
        val results = mockk<AggregationResults<Question>>()
        every { results.uniqueMappedResult } returns question
        every { mongoTemplate.aggregate(any<org.springframework.data.mongodb.core.aggregation.Aggregation>(), any<String>(), any<Class<Question>>()) } returns results

        val result = questionService.findRandom()

        assertNotNull(result)
        assertEquals("Zufällige Frage", result!!.text)
    }

    @Test
    fun `submit creates pending question`() {
        every { questionRepository.save(any()) } answers { firstArg() }

        val result = questionService.submit("New question?", "cat1", "user1")

        assertEquals("New question?", result.text)
        assertEquals(QuestionStatus.PENDING, result.status)
        assertEquals("user1", result.submittedBy)
    }

    @Test
    fun `review approves question`() {
        val question = Question(id = "1", categoryId = "cat1", text = "Q?", status = QuestionStatus.PENDING)
        every { questionRepository.findById("1") } returns Optional.of(question)
        every { questionRepository.save(any()) } answers { firstArg() }

        val result = questionService.review("1", "admin1", approved = true, note = "Good")

        assertEquals(PUBLISHED, result.status)
        assertEquals("admin1", result.reviewedBy)
        assertNotNull(result.publishedAt)
    }

    @Test
    fun `review rejects question`() {
        val question = Question(id = "1", categoryId = "cat1", text = "Q?", status = QuestionStatus.PENDING)
        every { questionRepository.findById("1") } returns Optional.of(question)
        every { questionRepository.save(any()) } answers { firstArg() }

        val result = questionService.review("1", "admin1", approved = false)

        assertEquals(QuestionStatus.REJECTED, result.status)
        assertNull(result.publishedAt)
    }
}
