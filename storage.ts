import { type QuestionSet } from "@shared/schema";

export interface IStorage {
  getSampleTest(): Promise<QuestionSet>;
}

export class MemStorage implements IStorage {
  async getSampleTest(): Promise<QuestionSet> {
    return {
      title: "General Knowledge Sample Test",
      durationMinutes: 10,
      passingScore: 60,
      questions: [
        {
          id: "1",
          text: "What is the capital of France?",
          options: ["London", "Berlin", "Paris", "Madrid"],
          correctOption: 2
        },
        {
          id: "2",
          text: "Which planet is known as the Red Planet?",
          options: ["Venus", "Mars", "Jupiter", "Saturn"],
          correctOption: 1
        },
        {
          id: "3",
          text: "What is 2 + 2?",
          options: ["3", "4", "5", "6"],
          correctOption: 1
        },
        {
          id: "4",
          text: "Who wrote 'Romeo and Juliet'?",
          options: ["Charles Dickens", "William Shakespeare", "Mark Twain", "Jane Austen"],
          correctOption: 1
        },
        {
          id: "5",
          text: "What is the largest ocean on Earth?",
          options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
          correctOption: 3
        }
      ]
    };
  }
}

export const storage = new MemStorage();
