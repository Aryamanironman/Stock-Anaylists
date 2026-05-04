import fs from 'fs';
import yahooFinance from 'yahoo-finance2';
try {
  yahooFinance.historical('AAPL', {period1: '2023-01-01', interval: '1mo'}).then(d => {
    fs.writeFileSync('out.txt', "success");
  }).catch(e => fs.writeFileSync('out.txt', "prom err " + e.message));
} catch(e) { fs.writeFileSync('out.txt', "sync err\n" + e.message) }
