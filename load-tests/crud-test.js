import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '1m', target: 20 },
    { duration: '20s', target: 0 },
  ],
};

export default function () {
  let res = http.get('http://api.local/api/projects', {
    headers: { 'x-organization-id': 't1' },
  });
  check(res, { 'status was 200': (r) => r.status == 200 });
  sleep(1);
}
