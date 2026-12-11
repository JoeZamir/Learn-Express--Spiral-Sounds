import { getDBConnection } from "../db/db.js";

async function deleteEntry() {

    const db = await getDBConnection();

    db.run("Delete from users WHERE name = ?", ['alex loggy'], function (err) {
        if (err) {
            console.log('SQL error: ', err)
            return
        }

        console.log('changes', this.changes)

        if (this.changes > 0) {
            console.log('deletion successful')
        } else {
            console.log(`no entry matching 2`)
        }
    });
}

deleteEntry()
