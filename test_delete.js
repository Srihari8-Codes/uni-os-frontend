import axios from 'axios';

async function testAuth() {
    try {
        console.log("Logging in as admin...");
        const loginRes = await axios.post('http://103.249.82.251:8009/auth/login', {
            email: 'admin@unios.com',
            password: 'admin123'
        });
        const token = loginRes.data.token || loginRes.data;

        console.log("Attempting to PUT batch 12...");
        const putRes = await axios.put('http://103.249.82.251:8009/batches/12', {
            name: "Updated Batch"
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        console.log("PUT success!");
    } catch (err) {
        console.error("Test failed:");
        if (err.response) {
            console.error("Status:", err.response.status);
            console.error("Data:", err.response.data);
        } else {
            console.error(err.message);
        }
    }
}

testAuth();
