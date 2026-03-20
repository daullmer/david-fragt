package io.ullmer.category

import org.springframework.data.mongodb.repository.MongoRepository

interface CategoryRepository : MongoRepository<Category, String> {
    fun findBySlug(slug: String): Category?
    fun findAllByOrderBySortOrderAsc(): List<Category>
}
