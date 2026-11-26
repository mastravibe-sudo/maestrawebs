type ConsumeRpc = (
  fn: "consume_ai_message",
  args: { p_limit: number }
) => Promise<{ data: number | null; error: { message: string } | null }>;

const rpc = supabase.rpc.bind(supabase) as unknown as ConsumeRpc;
const { data: used, error: usageError } = await rpc("consume_ai_message", { p_limit: limit });