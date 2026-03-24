require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const axios = require('axios');
const cheerio = require('cheerio');
const SITES_CONFIG = require('./config/sites');
const newsRepository = require('./repositories/NewsRepository');
const categoryRepository = require('./repositories/CategoryRepository');
const aiService = require('./services/AiService');

const httpClient = axios.create({
    timeout: 10000,
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' }
});

const scrapeSite = async (config) => {
    try {
        console.log(`[Scraper] Парсинг ${config.name}...`);
        const { data } = await httpClient.get(config.url);
        const $ = cheerio.load(data);
        const newsList = [];

        $(config.container).slice(0, 10).each((_, element) => {
            const $el = $(element);

            const linkSelector = config.selectors.link;
            const linkNode = typeof linkSelector === 'function' ? linkSelector($el) : $el.find(linkSelector);
            
            let rawLink = linkNode.attr('href');

            let sourceLink = rawLink;
            if (rawLink && rawLink.startsWith('/')) {
                const origin = new URL(config.url).origin;
                sourceLink = `${origin}${rawLink}`;
            }

            const title = $el.find(config.selectors.title).text().trim();

            let description = '';
            if (typeof config.selectors.description === 'function') {
                description = config.selectors.description($el);
            } else {
                description = $el.find(config.selectors.description).text().trim();
            }

            let image = '';
            if (typeof config.selectors.image === 'function') {
                image = config.selectors.image($el);
            } else {
                image = $el.find(config.selectors.image).attr('src');
            }

            if (title && sourceLink) {
                newsList.push({
                    title,
                    sourceLink,
                    image: image || '',
                    description,
                    source: config.name,
                });
            }
        });
        return newsList;
    } catch (error) {
        console.error(`[Scraper] Помилка ${config.name}:`, error.message);
        return [];
    }
};

const runScraperPipeline = async () => {
    console.log('1. Старт швидкого збору новин');
    const results = await Promise.all(SITES_CONFIG.map(config => scrapeSite(config)));
    const allNews = results.flat();

    if (allNews.length > 0) {
        try {
            await newsRepository.insertMany(allNews);
            console.log(`[DB] Нові новини успішно збережено в БД зі статусом 'pending'`);
        } catch (error) {
            if (error.code !== 11000) {
                 console.error('[DB] Помилка збереження:', error.message);
            }
        }
    }
    console.log('Збір завершено');
};

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

// const processPendingNewsWithLLM = async () => {
//     console.log('Збагачення даних через Google Gemini');

//     const pendingNews = await newsRepository.getPendingNews(5);

//     if (pendingNews.length === 0) {
//         console.log('Немає новин для AI обробки.');
//         return;
//     }

//     console.log(`Оброблюємо ${pendingNews.length} новин...`);

//     const categories = await categoryRepository.findAllActive();

//     for (const news of pendingNews) {
//         try {
//             console.log(`Аналізую: "${news.title.substring(0, 40)}..."`);
            
//             const aiData = await aiService.analyzeNews(news.title, news.description, categories);

//             await newsRepository.updateAIResult(news._id, aiData);
            
//             console.log(`Успішно. Категорія: [${aiData.category}], Теги: ${aiData.tags.join(', ')}`);

//             await delay(2000); 

//         } catch (error) {
//             console.error(`Помилка обробки новини ID ${news._id}`);
//             await newsRepository.markAsFailed(news._id);
//         }
//     }
//     console.log('AI обробку завершено\n');
// };

const processPendingNewsWithLLM = async () => {
    console.log('Збагачення даних через Google Gemini');

    const pendingNews = await newsRepository.getPendingNews(5);

    if (pendingNews.length === 0) {
        console.log('Немає новин для AI обробки.');
        return;
    }

    console.log(`Оброблюємо ${pendingNews.length} новин...`);

    const categories = await categoryRepository.findAllActive();

    for (const news of pendingNews) {
        try {
            console.log(`Аналізую: "${news.title.substring(0, 40)}..."`);

            const aiData = await aiService.analyzeNews(news.title, news.description, categories);

            const matchedCategory = categories.find(
                cat => cat.name.toLowerCase() === aiData.category.toLowerCase()
            );

            const categoryNameForLogs = aiData.category; 

            if (matchedCategory) {
                aiData.category = matchedCategory._id; 
            } else {
                console.warn(`Категорію "${aiData.category}" не знайдено в БД. Ставимо null.`);
                aiData.category = null; 
            }
            
            await newsRepository.updateAIResult(news._id, aiData);
            
            console.log(`Успішно. Категорія: [${categoryNameForLogs}], Теги: ${aiData.tags.join(', ')}`);

            await delay(2000); 

        } catch (error) {
            console.error(`Помилка обробки новини ID ${news._id}`);
            await newsRepository.markAsFailed(news._id);
        }
    }
    console.log('AI обробку завершено\n');
};

module.exports = { runScraperPipeline, processPendingNewsWithLLM };