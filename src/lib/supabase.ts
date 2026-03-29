import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://kuuhqjcbbfqlqnzmslyn.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt1dWhxamNiYmZxbHFuem1zbHluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MTYyNTksImV4cCI6MjA5MDI5MjI1OX0.dIJKSZePyCIiXkeTF7UNErwKkZwprcA95I58bLQz6R4";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);