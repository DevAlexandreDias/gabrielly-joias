import { EditorialHero } from "@/components/home/EditorialHero";
import { CollectionShowcase } from "@/components/home/CollectionShowcase";
import { AtendimentoPersonalizado, DestaquesEditoriais, ExperienciaPresente, Introducao, Produto3D, VisitaLoja } from "@/components/home/HomeSecoes";

export default function Inicio() {
  return (
    <>
      <EditorialHero />
      <Introducao />
      <CollectionShowcase />
      <DestaquesEditoriais />
      <ExperienciaPresente />
      <Produto3D />
      <AtendimentoPersonalizado />
      <VisitaLoja />
    </>
  );
}
