import http from 'k6/http';
import { check } from 'k6';

export const options = {
    scenarios: {
        pesquisa: {
            executor: 'constant-arrival-rate',
            rate: 1,
            timeUnit: '1s',
            duration: '2m',
            preAllocatedVUs: 5,
            maxVUs: 10,
        }
    },
    thresholds: {
        http_req_failed: ['rate<0.01'],
        http_req_duration: ['p(95)<2000'],
        checks: ['rate==1'],
    }
};

export default function () {
    const response = http.post(
        'http://172.31.16.1:3000/pesquisar',
        JSON.stringify({
            username: 'IsackPerovano'
        }),
        {
            headers: {
                'Content-Type': 'application/json'
            }
        }
    );

    check(response, {
        'Status 200': res => res.status === 200,

        'Estatisticas disponiveis': res =>
            res.status === 200 && res.json('con') != null
    });

    if (response.status !== 200) {
        console.error(
            `Status: ${response.status} | Body: ${response.body}`
        );
    }
}