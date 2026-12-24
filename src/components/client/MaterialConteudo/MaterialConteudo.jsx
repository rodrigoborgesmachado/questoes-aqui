import React from 'react';
import { montarCapitulo } from '../../../utils/capitulo';
import './MaterialConteudo.css';

const MaterialConteudo = ({ conteudo }) => {
    const { html, secoes, isCapitulo } = montarCapitulo(conteudo);

    return (
        <>
            {secoes.length > 0 && (
                <nav className="material-indice" aria-labelledby="material-indice-titulo">
                    <h2 id="material-indice-titulo" className="h6 mb-0">Neste capítulo</h2>
                    <ol>
                        {secoes.map((secao) => (
                            <li key={secao.id}><a href={`#${secao.id}`} dangerouslySetInnerHTML={{ __html: secao.titulo }}></a></li>
                        ))}
                    </ol>
                </nav>
            )}
            <div className={`question-statement mb-0${isCapitulo ? ' material-capitulo' : ''}`} dangerouslySetInnerHTML={{ __html: html }}></div>
        </>
    );
};

export default MaterialConteudo;
