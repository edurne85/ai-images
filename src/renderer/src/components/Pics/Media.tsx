function isVideo(path: string): boolean {
    return /\.mp4$/.test(path);
}

type MediaProps = {
    src: string;
    alt?: string;
};

function Media({ src, alt }: MediaProps): React.JSX.Element {
    return isVideo(src) ? (
        <video className="pic" controls autoPlay muted loop>
            <source src={src} />
        </video>
    ) : (
        <img className="pic" src={src} alt={alt} />
    );
}

export { type MediaProps, Media };
