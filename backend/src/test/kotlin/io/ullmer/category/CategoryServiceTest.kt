package io.ullmer.category

import io.mockk.every
import io.mockk.mockk
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import java.util.Optional

class CategoryServiceTest {

    private val categoryRepository = mockk<CategoryRepository>()
    private val categoryService = CategoryService(categoryRepository)

    @Test
    fun `findAll returns categories sorted by sortOrder`() {
        val categories = listOf(
            Category(id = "1", name = "A oder B", slug = "a-oder-b", sortOrder = 0),
            Category(id = "2", name = "Würdest du eher", slug = "wuerdest-du-eher", sortOrder = 1)
        )
        every { categoryRepository.findAllByOrderBySortOrderAsc() } returns categories

        val result = categoryService.findAll()

        assertEquals(2, result.size)
        assertEquals("A oder B", result[0].name)
    }

    @Test
    fun `findBySlug returns category when found`() {
        val category = Category(id = "1", name = "A oder B", slug = "a-oder-b")
        every { categoryRepository.findBySlug("a-oder-b") } returns category

        val result = categoryService.findBySlug("a-oder-b")

        assertNotNull(result)
        assertEquals("A oder B", result!!.name)
    }

    @Test
    fun `findBySlug returns null when not found`() {
        every { categoryRepository.findBySlug("nonexistent") } returns null

        val result = categoryService.findBySlug("nonexistent")

        assertNull(result)
    }

    @Test
    fun `findById returns category when found`() {
        val category = Category(id = "1", name = "A oder B", slug = "a-oder-b")
        every { categoryRepository.findById("1") } returns Optional.of(category)

        val result = categoryService.findById("1")

        assertNotNull(result)
        assertEquals("1", result!!.id)
    }

    @Test
    fun `findById returns null when not found`() {
        every { categoryRepository.findById("999") } returns Optional.empty()

        val result = categoryService.findById("999")

        assertNull(result)
    }
}
