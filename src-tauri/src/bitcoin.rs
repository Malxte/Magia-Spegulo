use serde::{Deserialize, Serialize};

// The data structure for the price information we want to send to the frontend.
// `pub` is important so it's visible outside this module.
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct BitcoinData {
    pub eur: f64,
    pub eur_24h_change: f64,
}

// A helper struct to match the nested JSON structure from the CoinGecko API.
// This is only used internally in this file.
#[derive(Debug, Deserialize)]
struct ApiResponse {
    bitcoin: BitcoinData,
}

#[tauri::command]
pub async fn fetch_bitcoin_price() -> Result<BitcoinData, String> {
    let url = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=eur&include_24hr_change=true";
    
    match reqwest::get(url).await {
        Ok(response) => {
            if response.status().is_success() {
                // Try to parse the JSON into our ApiResponse struct
                match response.json::<ApiResponse>().await {
                    Ok(api_response) => Ok(api_response.bitcoin), // Return the nested bitcoin data
                    Err(e) => Err(format!("Failed to parse JSON: {}", e)),
                }
            } else {
                Err(format!("API request failed with status: {}", response.status()))
            }
        }
        Err(e) => Err(format!("Network request failed: {}", e)),
    }
}
