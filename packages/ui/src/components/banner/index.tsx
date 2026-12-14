import type { PropsWithChildren } from 'react'
import classes from './banner.module.css'
import Typography from '../typography'

type BannerProps = PropsWithChildren<{
    /** Заголовок баннера */
    heading: string
}>

export default function Banner({ heading, children }: BannerProps) {
    return (
        <div className={classes.banner}>
            <div className="container">
                <Typography variant='h1' text={heading} />
                {children}
            </div>
        </div>
    )
}