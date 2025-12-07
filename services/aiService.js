const kmeans = require('node-kmeans');

// --- MOCK AI FUNCTIONS (Core unchanged) ---

const getEmbedding = async (text) => {
    await new Promise(resolve => setTimeout(resolve, 100)); 
    const MOCK_EMBEDDING_SIZE = 1024; 
    const vector = Array.from({ length: MOCK_EMBEDDING_SIZE }, () => Math.random() * 2 - 1);
    return Promise.resolve(vector);
};

const analyzeSentimentAndBias = async (text) => {
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
        return Promise.resolve({
            sentimentScore: 0,
            biasLabel: 'N/A - Missing Content'
        });
    }
    let bias = 'Neutral';
    if (text.toLowerCase().includes('political') || text.toLowerCase().includes('election')) {
        bias = Math.random() > 0.5 ? 'Slightly Left' : 'Slightly Right';
    }
    return Promise.resolve({ 
        sentimentScore: parseFloat(((Math.random() * 2) - 1).toFixed(3)), 
        biasLabel: bias 
    });
};

const generateSimplifiedText = async (text) => {
    await new Promise(resolve => setTimeout(resolve, 200)); 
    const mockSimplification = `In simple terms, ${text.split(' ')[2]} did a thing. The effect is small, but important for the future.`;
    return Promise.resolve(mockSimplification);
};

// NOTE: runBatchClustering (Clustering Logic) has been removed as per the new threshold methodology.

// --- QUIZ GENERATION FUNCTIONS (UPSC Quality Mock) ---

const POLICY_OBJECTIVES = [
    'Enhancing digital literacy for rural communities',
    'Achieving net-zero carbon neutrality by 2070',
    'Streamlining federal tax collection',
    'Improving the access and quality of rural healthcare',
    'Boosting Foreign Direct Investment in key sectors'
];

const createDynamicQuestion = (article, index, category) => {
    const questionType = index % 4; 
    
    let correctAnswer = POLICY_OBJECTIVES[index % POLICY_OBJECTIVES.length];
    let questionText = 'Analytical Reasoning Question...';
    let options; 
    let explanation = `The context for this ${category} question is derived from the article titled: ${article.headline}.`;

    const allOptions = [...POLICY_OBJECTIVES, 'Increasing urban population density', 'Privatizing core public sector units'];
    
    let wrongOptions = allOptions.filter(opt => opt !== correctAnswer).sort(() => Math.random() - 0.5).slice(0, 3);
    
    options = [correctAnswer, ...wrongOptions].sort(() => Math.random() - 0.5); 
    
    switch (questionType) {
        case 0:
            questionText = `Which of the following is the **PRIMARY objective** of the ${category} policy mentioned in the news?`;
            break;
        case 1:
            questionText = `The policy change discussed is expected to MOST LIKELY result in which **secondary impact** on the economy?`;
            correctAnswer = 'Increased competitiveness for Medium and Small Enterprises (MSMEs)';
            let case1WrongOptions = ['Massive devaluation of Rupee', 'Immediate spike in oil prices', 'Complete closure of domestic manufacturing'];
            options = [correctAnswer, ...case1WrongOptions].sort(() => Math.random() - 0.5); 
            break;
        case 2:
            questionText = `The recent clearance of the ${category} bill derives legislative authority from which Constitutional provision?`;
            correctAnswer = 'Union List (Schedule VII)';
            let case2WrongOptions = ['Concurrent List (Schedule VII)', 'Residuary Powers (Article 248)', 'State List (Schedule VII)'];
            options = [correctAnswer, ...case2WrongOptions].sort(() => Math.random() - 0.5); 
            break;
        case 3:
            questionText = `The international agreement mentioned in the news (related to ${category}) primarily targets which specific environmental goal?`;
            correctAnswer = 'A reduction in global greenhouse gas emissions by 2040.';
            let case3WrongOptions = ['Complete ban on plastic use by 2030.', 'Mandatory use of fossil fuels.', 'Establishment of new trade routes.'];
            options = [correctAnswer, ...case3WrongOptions].sort(() => Math.random() - 0.5); 
            break;
    }
    
    return {
        questionText: questionText,
        options: options,
        correctAnswer: correctAnswer, 
        explanation: explanation,
        sourceArticleId: article._id,
        category: category, 
        difficulty: questionType === 1 ? 'Difficult' : (questionType === 0 ? 'Moderate' : 'Easy')
    };
};


const generateWeeklyQuiz = async (articles, numQuestions) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const sourceArticles = articles.filter(a => a.simplifiedText);
    const sourceCount = sourceArticles.length;
    
    if (sourceCount === 0) {
        throw new Error("Cannot generate quiz: No source articles found with simplified text.");
    }
    
    const questions = [];
    const categories = ['Economy', 'Polity', 'International', 'Environment']; 

    for (let i = 0; i < numQuestions; i++) {
        const article = sourceArticles[i % sourceCount]; 
        const category = categories[i % categories.length];
        
        if (article.headline.length > 30) { 
            questions.push(createDynamicQuestion(article, i, category));
        }
    }
    
    return Promise.resolve({
        date: new Date(),
        title: `Weekly Current Affairs Assessment (${questions.length} Qs)`,
        questions: questions
    });
};

const generateCustomQuiz = async (articles, numQuestions) => {
    await new Promise(resolve => setTimeout(resolve, 300));

    const questions = [];
    const sourceArticles = articles.filter(a => a.simplifiedText);
    const sourceCount = sourceArticles.length;
    const categories = ['Polity', 'Economy', 'General'];

    if (sourceCount === 0) {
        throw new Error("Cannot generate quiz: No source articles found with simplified text.");
    }
    
    for (let i = 0; i < numQuestions; i++) {
        const article = sourceArticles[i % sourceCount];
        const category = categories[i % categories.length];

        if (article.headline.length > 30) {
             questions.push(createDynamicQuestion(article, i, category));
        }
    }

    return Promise.resolve({
        title: `Flexi-Quiz (${questions.length} Qs) - Practice Session`,
        questions: questions
    });
};


module.exports = {
    getEmbedding,
    analyzeSentimentAndBias,
    generateSimplifiedText,
    // runBatchClustering is intentionally REMOVED
    generateWeeklyQuiz,
    generateCustomQuiz, 
};