npm run lint && npm run typecheck && npm run build
node dist/server.js &
PID=$!
sleep 1
curl -fsS localhost:3000/health >/dev/null
curl -fsS "localhost:3000/v1/echo?msg=hi" >/dev/null
curl -fsS -X POST localhost:3000/v1/echo -H 'content-type: application/json' -d '{"msg":"hi"}' >/dev/null
kill $PID
