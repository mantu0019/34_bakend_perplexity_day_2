import { ChatGoogleGenerativeAI } from "@langchain/google-genai";


const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash-lite",
  apiKey: "your-api-key"
});


export async function testai(){

 model.invoke("hello buddy how are you")
 .then((response)=>{
          console.log(response.text)
 })



}