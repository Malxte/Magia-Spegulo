use rss::Channel;
use atom_syndication::Feed;
use reqwest;
use serde::{Deserialize, Serialize};

// The data structure for a single news item
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct NewsItem {
    pub title: String,
    // We could add more fields here in the future, like link, description etc.
}

// The command that will be invoked from the frontend to get news
#[tauri::command]
pub async fn fetch_news_command(source: String) -> Result<Vec<NewsItem>, String> {
    match fetch_news(&source).await {
        Ok(items) => Ok(items),
        Err(e) => Err(e.to_string()),
    }
}

// --- Private helper functions ---

async fn fetch_rss(url: &str) -> Result<Vec<NewsItem>, reqwest::Error> {
    let content = reqwest::get(url).await?.bytes().await?;
    let channel = match Channel::read_from(&content[..]) {
        Ok(channel) => channel,
        Err(_) => return Ok(vec![]), // Return empty vec on parsing error
    };
    let items: Vec<NewsItem> = channel
        .items()
        .iter()
        .map(|item| NewsItem {
            title: item.title().unwrap_or("").to_string(),
        })
        .collect();
    Ok(items)
}

async fn fetch_atom(url: &str) -> Result<Vec<NewsItem>, reqwest::Error> {
    let content = reqwest::get(url).await?.bytes().await?;
    let feed = match Feed::read_from(&content[..]) {
        Ok(feed) => feed,
        Err(_) => return Ok(vec![]), // Return empty vec on parsing error
    };
    let items: Vec<NewsItem> = feed
        .entries()
        .iter()
        .map(|entry| NewsItem {
            title: entry.title().to_string(),
        })
        .collect();
    Ok(items)
}

async fn fetch_news(source: &str) -> Result<Vec<NewsItem>, reqwest::Error> {
    match source {
        "Tagesschau" => fetch_rss("https://www.tagesschau.de/xml/rss2/").await,
        "heise" => fetch_atom("https://www.heise.de/rss/heise-atom.xml").await,
        _ => Ok(vec![]),
    }
}
