export const metadata = {
  title: "Política de Privacidade — Aluga Clube TL",
};

export default function PrivacidadePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6 text-sm leading-relaxed">
      <h1 className="text-xl font-semibold">Política de Privacidade</h1>
      <p className="text-muted-foreground">Última atualização: dezembro de 2026.</p>

      <section className="space-y-2">
        <h2 className="font-medium">1. Quem trata seus dados</h2>
        <p>
          O Aluga Clube TL é o controlador dos dados pessoais tratados nesta plataforma, nos termos da Lei Geral
          de Proteção de Dados (LGPD, Lei nº 13.709/2018). Contato para assuntos de privacidade:{" "}
          <a href="mailto:vmdevlabs@gmail.com" className="underline">
            vmdevlabs@gmail.com
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">2. Quais dados coletamos</h2>
        <p>
          <strong>De quem busca um espaço (interessado):</strong> nome, telefone com WhatsApp, data desejada,
          número de pessoas, tipo de evento e mensagem opcional, preenchidos no formulário &quot;Tenho
          interesse&quot;. Não é preciso criar conta para isso.
        </p>
        <p>
          <strong>De quem anuncia um espaço (dono):</strong> nome, e-mail, telefone, endereço do espaço (privado,
          nunca exibido publicamente), fotos, e dados de pagamento do plano (o Aluga Clube TL não armazena número
          de cartão ou dados bancários — a cobrança é feita por link de Pix de um parceiro de pagamentos).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">3. Para que usamos esses dados</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Enviar o interesse do visitante diretamente ao dono do espaço escolhido, por WhatsApp.</li>
          <li>Permitir que o dono gerencie seu anúncio, agenda e reservas.</li>
          <li>Analisar e aprovar anúncios, e investigar denúncias.</li>
          <li>Cumprir obrigações legais e responder a autoridades, quando exigido por lei.</li>
        </ul>
        <p>Nunca vendemos dados pessoais a terceiros.</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">4. Com quem compartilhamos</h2>
        <p>
          Os dados do interessado em um espaço são compartilhados apenas com o dono daquele espaço específico, via
          WhatsApp. Usamos fornecedores de infraestrutura (hospedagem na Cloudflare, banco de dados na Supabase) e
          de pagamento (InfinitePay) só para operar o serviço, nunca para fins próprios desses fornecedores.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">5. Por quanto tempo guardamos</h2>
        <p>
          Dados de interesse ficam associados ao anúncio enquanto ele existir. Se o plano do dono voltar para o
          Básico por atraso no pagamento, os dados de agenda e reservas são mantidos por 90 dias antes de
          qualquer limpeza. Dados de conta do dono ficam enquanto a conta existir.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">6. Seus direitos (LGPD)</h2>
        <p>Você pode solicitar, a qualquer momento, por e-mail:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Confirmação de que tratamos seus dados, e acesso a eles.</li>
          <li>Correção de dados incompletos, inexatos ou desatualizados.</li>
          <li>Exclusão dos seus dados pessoais, exceto quando a lei exigir retenção.</li>
          <li>Informação sobre com quem compartilhamos seus dados.</li>
          <li>Revogação de consentimento dado anteriormente.</li>
        </ul>
        <p>
          Para exercer qualquer um desses direitos, escreva para{" "}
          <a href="mailto:vmdevlabs@gmail.com" className="underline">
            vmdevlabs@gmail.com
          </a>{" "}
          informando seu nome e telefone usados no site. Respondemos em até 15 dias.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">7. Cookies e armazenamento local</h2>
        <p>
          Usamos apenas cookies essenciais para manter sua sessão de login (dono/admin). Não usamos cookies de
          rastreamento ou publicidade de terceiros. A busca por espaços próximos usa a localização do seu
          navegador só durante a sessão, para ordenar a lista — nunca é salva em nosso banco de dados.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">8. Alterações desta política</h2>
        <p>Podemos atualizar esta política. A versão em vigor é sempre a publicada nesta página.</p>
      </section>
    </div>
  );
}
