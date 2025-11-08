import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { Rate } from 'k6/metrics';
import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';

const errorRate = new Rate('errors');

const testData = new SharedArray('users', function () {
    const csvData = open('../data/users.csv');
    const parsedData = papaparse.parse(csvData, { header: true }).data;
    return parsedData;
});

export const options = {
    scenarios: {
        login_test: {
            executor: 'ramping-arrival-rate',
            preAllocatedVUs: 50,
            maxVUs: 100,
            stages: [
                { duration: '30s', target: 10 },
                { duration: '1m', target: 20 },
                { duration: '2m', target: 20 },
                { duration: '30s', target: 0 }
            ],
        },
    },
    thresholds: {
        'http_req_duration': ['p(95)<1500'],
        'errors': ['rate<0.03'],
        'checks': ['rate>0.97'],
    },
};

export default function () {
    const userIndex = Math.floor(Math.random() * testData.length);
    const userData = testData[userIndex];

    const payload = JSON.stringify({
        username: userData.user,
        password: userData.passwd
    });

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    const response = http.post('https://fakestoreapi.com/auth/login', payload, params);

    const checkResult = check(response, {
        'status is successful': (r) => r.status === 201,
        'response time < 1.5s': (r) => r.timings.duration < 1500,
        'has token in response': (r) => r.json('token') !== undefined,
    });

    errorRate.add(!checkResult);

    sleep(1);
}
