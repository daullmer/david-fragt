import FrageClient from "./FrageClient";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function FragePage({ params }: Props) {
  const { id } = await params;
  return <FrageClient id={id} />;
}
