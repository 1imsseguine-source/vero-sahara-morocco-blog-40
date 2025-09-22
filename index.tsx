import { GoogleGenAI } from "@google/genai";

const plannerForm = document.getElementById('planner-form') as HTMLFormElement;

if (plannerForm) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const loader = document.getElementById('loader');
    const resultContainer = document.getElementById('planner-result');
    const planTripBtn = document.getElementById('plan-trip-btn');

    plannerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!loader || !resultContainer || !planTripBtn) return;

        // Show loader and disable button
        loader.classList.remove('hidden');
        resultContainer.innerHTML = '';
        resultContainer.classList.add('hidden');
        planTripBtn.setAttribute('disabled', 'true');
        planTripBtn.textContent = 'Planning...';


        const formData = new FormData(plannerForm);
        const days = formData.get('days');
        const style = formData.get('style');
        const interests = formData.get('interests');

        const prompt = `
            You are an expert Moroccan tour guide for 'Vero Sahara Morocco'. A customer is using an interactive planner on the company blog to get a personalized tour itinerary.

            Based on the following preferences, create a suggested day-by-day itinerary. The tone should be exciting, welcoming, and professional.

            Start with a catchy and descriptive title for the tour. Then, provide a brief 2-3 sentence summary of the trip. Finally, detail the itinerary day by day.

            **Customer Preferences:**
            - **Duration:** ${days} days
            - **Travel Style:** ${style}
            - **Main Interests:** ${interests}

            **Output Format Instructions:**
            - The entire response must be a single block of HTML.
            - Use an <h2> for the main tour title.
            - Use a <p> for the summary.
            - For each day, use an <h3> for the day's title (e.g., 'Day 1: Arrival in Marrakech') and a <p> for that day's description.
            - Do not include \`\`\`html or any other markdown formatting. Just provide the raw HTML elements as requested.
            - End with a call to action section inside a div with class "cta-section" linking to the main website "https://verosaharamorocco.com/" for booking.
        `;

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            resultContainer.innerHTML = response.text;

        } catch (error) {
            console.error(error);
            resultContainer.innerHTML = `<p class="error">Sorry, we couldn't generate your itinerary at the moment. Please try again later.</p>`;
        } finally {
            // Hide loader and re-enable button
            loader.classList.add('hidden');
            resultContainer.classList.remove('hidden');
            planTripBtn.removeAttribute('disabled');
            planTripBtn.textContent = 'Plan My Trip';
        }
    });
}
