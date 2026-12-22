import React from 'react';

function PreviewNotice() {
    return (
        <aside aria-label='Draft preview' className='bg-band text-band-fg'>
            <p className='container-page py-2 text-center text-sm'>
                <strong>Draft preview.</strong> Contact details are placeholders and the form does not send.
            </p>
        </aside>
    );
}

export default PreviewNotice;
