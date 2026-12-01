await evaluate(`__lab.set(__FACTORS__)`);
await sleep(3500);
return await evaluate(`__lab.snapshot()`);
