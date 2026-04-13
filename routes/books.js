const axios = require('axios');

module.exports = async function getBooks(query) {
  try {
    const response = await axios.get(
      `https://openlibrary.org/search.json?q=${query}`
    );

    return response.data.docs.slice(0, 5).map(book => ({
      title: book.title,
      author: book.author_name?.[0] || "Unknown",
      year: book.first_publish_year || "N/A"
    }));

  } catch (err) {
    return [{ error: "Failed to fetch books" }];
  }
};