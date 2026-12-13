@props(['url'])
{{-- REM logo (PNG made from resources/js/assets/logo.svg: email clients do not show SVG). --}}
<tr>
<td class="header">
<a href="{{ $url }}" style="display: inline-block;">
<img src="{{ asset('images/email-logo.png') }}" width="122" height="36" alt="REM Real Estate" style="display:block;border:0;width:122px;height:36px">
</a>
</td>
</tr>
