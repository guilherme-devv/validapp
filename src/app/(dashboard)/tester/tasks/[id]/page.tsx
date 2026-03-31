export default function TaskDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return <div>Tarefa {params.id} — em construção</div>;
}
