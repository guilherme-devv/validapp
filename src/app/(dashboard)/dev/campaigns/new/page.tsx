export default function NewCampaignPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Nova Campanha</h1>
        <p className="text-muted-foreground mt-1">
          Preencha os dados do seu app e inicie o recrutamento de testadores.
        </p>
      </div>
      <div className="border border-dashed border-border rounded-xl p-12 text-center">
        <p className="font-semibold mb-2">Formulário de criação de campanha</p>
        <p className="text-sm text-muted-foreground">
          Disponível no Milestone 3 (integração com Stripe).
        </p>
      </div>
    </div>
  );
}
