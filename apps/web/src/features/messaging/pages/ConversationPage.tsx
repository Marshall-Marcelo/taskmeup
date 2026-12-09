type Props = {
  conversationId: string;
};

const ConversationPage = ({ conversationId }: Props) => {
  return <div>{conversationId}</div>;
};

export default ConversationPage;
