<?php

namespace App\Http\Requests\Cms;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSocialLinksRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'linkedin' => ['nullable', 'url:http,https', 'max:500'],
            'github' => ['nullable', 'url:http,https', 'max:500'],
            'instagram' => ['nullable', 'url:http,https', 'max:500'],
            'whatsapp' => ['nullable', 'string', 'max:50'],
            'gmail' => ['nullable', 'email:rfc', 'max:255'],
            'order' => ['nullable', 'array'],
            'order.*' => ['string', 'in:linkedin,github,instagram,whatsapp,gmail'],
        ];
    }
}
