export type PreviewMessage = {
  files?: {id: string; original_name: string}[];
  id: string;
  text: string;
  outgoing: boolean;
  time: string;
  attachment?: string;
};

export type Conversation = {
  id: string;
  name: string;
  profession: string;
  pinned: boolean;
  archived: boolean;
  unread: number;
  messages: PreviewMessage[];
};

export const initialConversations: Conversation[] = [
  "Jordan Vale",
  "Alex Rowan",
  "Emma Field",
  "Taylor Brook",
  "Morgan Lake",
  "Riley North",
  "Ada Hart",
  "Sam River",
].map((name,index)=>({
  id:`conversation-${index+1}`,
  name,
  profession:["Freelancer","Student","Recruiter"][index%3],
  pinned:index<3,
  archived:index===7,
  unread:index%3===0?0:3,
  messages:[
    {
      id:`${index}-1`,
      text:"Hello, I hope you are doing well.",
      outgoing:false,
      time:"10:30 AM"
    },
    {
      id:`${index}-2`,
      text:"Doing quite well. How are you doing too?",
      outgoing:false,
      time:"10:30 AM"
    },
    {
      id:`${index}-3`,
      text:"Thank you! What do you think about the current project and our next steps?",
      outgoing:true,
      time:"3:25 PM"
    },
    {
      id:`${index}-4`,
      text:"That sounds good. I will review the project details.",
      outgoing:false,
      time:"3:30 PM"
    }
  ]
}));
