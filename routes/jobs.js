const axios = require('axios');

module.exports = async function getJobs(query) {
    try {
        console.log("🔍 Searching jobs for:", query);
        console.log("ENV:", process.env.ADZUNA_ID, process.env.ADZUNA_KEY);

        const response = await axios.get(
            `https://api.adzuna.com/v1/api/jobs/in/search/1`,
            {
                params: {
                    app_id: process.env.ADZUNA_ID,
                    app_key: process.env.ADZUNA_KEY,
                    what: query,
                    results_per_page: 5
                }
            }
        );

        console.log("API RESPONSE LENGTH:", response.data.results?.length);

        // ✅ handle empty results
        if (!response.data.results || response.data.results.length === 0) {
            return [{ error: "No jobs found" }];
        }

        return response.data.results.map(job => ({
            title: job.title,
            company: job.company.display_name,
            location: job.location.display_name,
            link: job.redirect_url
        }));

    } catch (err) {
        console.error("❌ JOB API ERROR:");
        console.error(err.response?.data || err.message);

        return [{ error: "No jobs found" }];
    }
};