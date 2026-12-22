/** Un tema listo para redactar, venga de la base Ideas o de un repo. */
export interface Tema {
  titulo: string;
  /** Lo que se muestra en la propiedad Fuente de la base Posts. */
  fuente: string;
  /** Material del que puede salir cada afirmación del post. */
  material: string;
  /** Id de la página de la idea, si vino de la base Ideas. */
  ideaId?: string;
}
