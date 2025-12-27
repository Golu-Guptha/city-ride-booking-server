try {
    require('./server.js');
} catch (e) {
    const fs = require('fs');
    fs.writeFileSync('full_error.txt', e.toString() + "\n" + e.stack);
    console.log("Error caught and written to full_error.txt");
}
