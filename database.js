const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'database.json');

class Database {
    constructor() {
        if (!fs.existsSync(dbPath)) {
            fs.writeFileSync(dbPath, JSON.stringify({}), 'utf8');
        }
    }

    read() {
        try {
            const data = fs.readFileSync(dbPath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            return {};
        }
    }

    write(data) {
        fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
    }

    get(key) {
        const data = this.read();
        return data[key];
    }

    set(key, value) {
        const data = this.read();
        data[key] = value;
        this.write(data);
        return value;
    }

    delete(key) {
        const data = this.read();
        delete data[key];
        this.write(data);
    }

    has(key) {
        const data = this.read();
        return key in data;
    }
}

module.exports = new Database();
