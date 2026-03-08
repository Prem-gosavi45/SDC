const API_URL = "https://script.google.com/macros/s/AKfycbwIsQrgNSkYPQCX5ctmxWEiMo3f-DLcQE9ga7eBcNKL9R1Hl3iE0q5u5vi9JB6L8PzQ/exec";

export async function api(action: string, data: any = {}) {

  const res = await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({
      action,
      ...data
    })
  });

  return res.json();
}