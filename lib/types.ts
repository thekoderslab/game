export type Profile = {
  id: string;
  name: "Hamza" | "Rabia";
  username: "hamza" | "rabia";
  email?: string;
  password_set: boolean;
};

export type Card = {
  id: string;
  created_by: string;
  assigned_to: string | null;
  title: string;
  description: string | null;
  image_url: string | null;
  timer_seconds: number;
  status: "active" | "archived";
  completed_at: string | null;
  created_at: string;
};

export type CardWithCreator = Card & {
  creator?: Pick<Profile, "id" | "name"> | null;
};
