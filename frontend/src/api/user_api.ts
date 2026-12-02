export async function getUser(user:string,pass:string) {
  //let url = new URL(baseURL);
  const headers = new Headers();
  headers.set('Content-Type', 'application/json');
  headers.append('action', 'get');
  const payload = JSON.stringify({'User':user,'Pass':pass});
  return await makeAPIcall(headers,payload);
}

export async function createUser(user:string,pass:string,email:string,profile_pic:string) {
  const headers = new Headers();
  headers.set('Content-Type', 'application/json');
  headers.append('action', 'create');
  const payload = JSON.stringify({'User':user,'Pass':pass,'Email':email,'Profile_Pic':profile_pic});
  return await makeAPIcall(headers,payload);
}

export async function deleteUser(user:string,pass:string) {
  const headers = new Headers();
  headers.set('Content-Type', 'application/json');
  headers.append('action', 'delete');
  const payload = JSON.stringify({'User':user,'Pass':pass});
  return await makeAPIcall(headers,payload);
}

async function makeAPIcall(headers:Headers,payload:string) {
  try {
    const response = await fetch('/api/user',{ method: 'POST', headers,body:payload});
 
    // Check if the HTTP status code is OK (200-299)
    if (!response.ok) {
      const errorText = await response.text();
      const parsed = JSON.parse(errorText);
      console.log('error text was:',parsed.error);
      throw new Error(parsed.error);
    } else {
      const data = await response.json();
      return data;
    }
  } catch (error) {
    if (error instanceof Error) {
    console.error("Fetch failed:", error.message);
    return ({'error':error.message});
    //return error;
  } else {
    console.error("Unexpected non-error thrown:", String(error));
    return error;
  }
    
  }
}
