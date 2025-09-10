const main = async () => {
  const res = await fetch("http://localhost:8080/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: "a",
      password: "a",
    }),
  });
  const rawHeaders = res.headers;
  const cookies = rawHeaders.getSetCookie();

  const testFriends = await fetch("http://localhost:8080/a/friends", {
    method: "GET",
    headers: {
      Cookie: cookies.join("; "),
    },
  });

  const content = await testFriends.text();
  console.log(content);
  //   {"results":[{"key":3,"name":"tswift","role":"E","status":"logged in"}]}
  //   지금 위처럼 데이터 나와요
  //   전에는 404 떴어요
};

main();
// 근데 로그인을 테스트 하는거에요? 80800/a 아 네 하셨네요
